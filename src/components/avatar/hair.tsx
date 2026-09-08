import { INK, STROKE, shade } from './palette'
import type { Gender } from './palette'

/**
 * Hair, headwear and hijab.
 *
 * Layers, back to front:
 *   back         - behind the head and body (volume, long fall)
 *   overShoulder - in front of the shirt, so length actually reads
 *   front        - the hairline, over the forehead
 *
 * The head is an oval spanning x 35-85, y 22-82, centred on (60, 52); ears sit
 * at x 34.6 and 85.4.
 *
 * METHOD. Flat-vector avatar hair is one generous mass that overlaps the head
 * and is trimmed back to it — not a thin band following the skull. The two
 * earlier versions of this file did the latter, which is why every style read
 * as the same dark smudge round a face however different the paths were: there
 * was never enough mass for a silhouette to exist. Shapes here start well
 * outside the head (x 28-92 is normal, x 22-98 for volume) and come down to a
 * hairline around y 38-42.
 *
 * WHO THIS IS FOR. The set is built for Algerian students rather than as a
 * generic Western pack. Hijab is not one option out of eighteen — it is five,
 * because a large share of the girls using this wear one and they are not
 * interchangeable. The uncovered styles lean to the thick, dark, wavy and
 * curly hair that is actually common here, and the boys' set is weighted to
 * crops, fades and curls with a kufi for those who wear one. Mohawks, dreads,
 * cornrows, box braids and space buns are gone: they were filling slots that
 * this audience had no use for.
 *
 * `usesHat` marks the covered styles, which take the hat colour rather than
 * the hair colour.
 */

export type HairPart = (c: string, dark: string) => JSX.Element

export type HairStyle = {
  id: string
  label: string
  usesHat?: boolean
  back?: HairPart
  overShoulder?: HairPart
  front: HairPart
}

const edge = {
  stroke: INK,
  strokeWidth: STROKE,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
}

/** Highlight sweep; decorative only, never load-bearing for recognition. */
function Shine({ d, dark, w = 2.6 }: { d: string; dark: string; w?: number }) {
  return <path d={d} stroke={dark} strokeWidth={w} fill="none" strokeLinecap="round" opacity={0.45} />
}

/**
 * The hairline shared by the short cuts: down the temples, across the brow.
 * Sits at y 38-40, low enough that the mass above it has room to read.
 */
const BROW = 'C 82 45 78.6 40.4 73.6 38.4 C 67 35.8 53 35.8 46.4 38.4 C 41.4 40.4 38 45 36 52'

/**
 * A covered head is a BAND, not a shape with a hole punched in it.
 *
 * The first attempt composed two subpaths and set fill-rule evenodd; the data
 * came out malformed, so every hijab rendered as a filled slab with a diagonal
 * slash across the face. One closed path — up the outer edge, over the crown,
 * down the far side, then back along the inner edge that frames the face —
 * needs no fill rule and strokes correctly on both edges.
 *
 * outer: how far the fabric sits from the head. inner: the face opening.
 * drop:  how far down the sides the band reaches.
 */
function band(outer: number, top: number, drop: number, inner = 41): string {
  const ox = 60 - outer
  const oxr = 60 + outer
  const ixr = 120 - inner
  return (
    `M ${ox} ${drop} ` +
    `C ${ox - 2} 30 ${ox + 13} ${top} 60 ${top} ` +
    `C ${oxr - 13} ${top} ${oxr + 2} 30 ${oxr} ${drop} ` +
    `L ${ixr} ${drop} ` +
    `C ${ixr + 1.6} 48 ${ixr - 7} 30.6 60 30.6 ` +
    `C ${inner + 7} 30.6 ${inner - 1.6} 48 ${inner} ${drop} Z`
  )
}

export const BOY_HAIR: HairStyle[] = [
  {
    // Clippered close. Low mass, and the only cut whose outline barely clears
    // the skull — which is what makes it read as short next to the rest.
    id: 'buzz', label: 'Buzz',
    front: (c, dark) => (
      <g>
        <path d="M 33.6 52 C 32.6 30.6 44 19.4 60 19.4 C 76 19.4 87.4 30.6 86.4 52 C 84.4 43.6 81 39 76 37 C 69.4 34.4 50.6 34.4 44 37 C 39 39 35.6 43.6 33.6 52 Z" fill={c} {...edge} />
        {/* Clipper texture, so it reads as hair cut short rather than as scalp. */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M ${41 + i * 7.6} 24.6 L ${40.6 + i * 7.6} 33`} stroke={dark} strokeWidth={1.8} strokeLinecap="round" opacity={0.4} />
        ))}
      </g>
    ),
  },
  {
    // Short crop with the fringe cut straight across — the flat brow edge is
    // the whole signature.
    id: 'crop', label: 'Crop',
    front: (c, dark) => (
      <g>
        <path d="M 32.6 52 C 31.4 28.6 44 16.6 60 16.6 C 76 16.6 88.6 28.6 87.4 52 L 87.4 40 L 32.6 40 Z" fill={c} {...edge} />
        <Shine d="M 43 27 Q 55 21.4 67 22" dark={dark} />
      </g>
    ),
  },
  {
    // Skin fade: nothing at the sides, a squared block on top, and a hard step
    // between them that is part of the outline.
    id: 'fade', label: 'Fade',
    front: (c, dark) => (
      <g>
        <path d="M 38.6 50 C 38.6 44.6 39.4 40.6 41 38.6 L 41 31.4 C 39 25.4 46.6 17.4 60 17.4 C 73.4 17.4 81 25.4 79 31.4 L 79 38.6 C 80.6 40.6 81.4 44.6 81.4 50 C 80.6 44 78.6 40.6 76 39 C 70 36 50 36 44 39 C 41.4 40.6 39.4 44 38.6 50 Z" fill={c} {...edge} />
        {/* Where the clippers step down: the skin below, the length above. */}
        <path d="M 41 31.4 C 48.6 27.4 71.4 27.4 79 31.4" stroke={dark} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.75} />
        <path d="M 41 38.6 C 48.6 35 71.4 35 79 38.6" stroke={dark} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.4} />
        <Shine d="M 47 21.4 Q 57 18 67 19" dark={dark} />
      </g>
    ),
  },
  {
    // Combed to one side with a parting cut into the mass. Asymmetric by
    // enough to read at 40px.
    id: 'sidePart', label: 'Side part',
    front: (c, dark) => (
      <g>
        <path d="M 31.6 53 C 30.6 27.4 43.4 15 60.6 15 C 78 15 89.4 27.4 88.4 53 C 86.4 43 82.6 37 76.6 34.4 C 68 30.6 55.4 33.6 46 42.6 C 47.6 34.6 45.4 29.4 39.4 26.6 C 35.4 31.4 32.6 40 31.6 53 Z" fill={c} {...edge} />
        <path d="M 39.4 26.6 C 35.6 33.4 33.4 41.4 32.6 50" stroke={dark} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.7} />
        <Shine d="M 56 24 Q 70 23 80 30" dark={dark} />
      </g>
    ),
  },
  {
    // Swept up and back. The mass clears the crown by a clear margin.
    id: 'quiff', label: 'Quiff',
    front: (c, dark) => (
      <g>
        <path d="M 34.6 52 C 33 30.6 37.4 16.6 47 9.4 C 55.4 3 68 3.4 75.4 10.6 C 80.6 15.6 82 22.6 79.4 29 C 85 34.6 87.4 42 86 52 C 84 44.6 80.6 40.4 75.6 38.4 C 68.6 35.6 52 35.6 45 38.4 C 39.6 40.4 36.4 44.6 34.6 52 Z" fill={c} {...edge} />
        <Shine d="M 50 16 Q 60 10.6 70 13.4" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // Short and spiked: the top edge is a run of points.
    id: 'spiky', label: 'Spiky',
    front: (c, dark) => (
      <g>
        <path d="M 34.6 52 C 34 40 35.4 31.4 38.6 25.4 L 42.6 17.4 L 45.4 26.6 L 51.4 14.6 L 54.6 25.4 L 60 12.6 L 65.4 25.4 L 68.6 14.6 L 74.6 26.6 L 77.4 17.4 L 81.4 25.4 C 84.6 31.4 86 40 85.4 52 C 83.4 44.6 80 40.4 75 38.4 C 68 35.6 52 35.6 45 38.4 C 40 40.4 36.6 44.6 34.6 52 Z" fill={c} {...edge} />
      </g>
    ),
  },
  {
    // Grown out and unstyled: an uneven, lumpy top edge.
    id: 'messy', label: 'Messy',
    front: (c, dark) => (
      <g>
        <path d="M 31.4 54 C 28.6 38 31.4 25.4 39.4 18.6 C 44 14.6 50 15.4 53.4 19.4 C 55.4 14 62.6 12.6 67.4 16.6 C 72.6 13.4 79.4 16.6 82 23.4 C 87.4 30.6 89 42 87 54 C 85 45.4 81.4 40.4 76 38.4 C 68.6 35.6 51.4 35.6 44 38.4 C 38.6 40.4 34.6 45.4 31.4 54 Z" fill={c} {...edge} />
        <Shine d="M 44 24 Q 56 18.6 68 21.4" dark={dark} />
      </g>
    ),
  },
  {
    // Short with a soft wave through it — the outline undulates rather than
    // arcs cleanly.
    id: 'wavyShort', label: 'Wavy',
    front: (c, dark) => (
      <g>
        <path d="M 32.6 53 C 30.6 36 34 24.6 41.4 18.6 C 46.6 14.4 53.4 15.4 56.6 20.6 C 60 15.4 67.4 14.4 72.6 18 C 79.4 22.6 83.4 27.4 86 36 C 87.4 42 87.4 48 86.6 53 C 84.6 44.6 81 40.4 76 38.4 C 68.6 35.6 51.4 35.6 44 38.4 C 39 40.4 35 44.6 32.6 53 Z" fill={c} {...edge} />
        <Shine d="M 43 26 Q 52 20.6 60 24 Q 68 27.4 76 24" dark={dark} />
      </g>
    ),
  },
  {
    // Tight curls close to the head: a scalloped edge, not a smooth one.
    id: 'curlyShort', label: 'Curly',
    front: (c, dark) => (
      <g>
        <path d="M 31.4 54 C 25.4 47.4 26.6 34.6 34 29.4 C 32.6 20.6 40 13.4 48.6 15.4 C 52 8.6 62.6 7.4 67.4 13.4 C 75.4 8.6 85.4 14.6 85 24 C 92.6 28.6 93.4 41.4 87.4 52.6 C 85.4 44.6 81.4 40.4 76 38.4 C 68.6 35.6 51.4 35.6 44 38.4 C 38.6 40.4 34 45 31.4 54 Z" fill={c} {...edge} />
        <Shine d="M 42 27 Q 54 20.6 66 23" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // The same curl, grown out: a wide, high mass well outside the head.
    id: 'curlyThick', label: 'Thick curls',
    front: (c, dark) => (
      <g>
        <path d="M 28.6 56 C 21.4 47.4 23 32 32.6 26.6 C 30.6 16 39.4 7.4 49.4 10.6 C 53.4 3.4 66.6 3.4 70.6 10 C 80.6 6 90.6 14 89.4 25 C 98 31 97 48 90 56 C 87.4 45.4 82.6 39.6 76 36.8 C 68 33.6 52 33.6 44 36.8 C 37.4 39.6 31.4 45.4 28.6 56 Z" fill={c} {...edge} />
        <Shine d="M 38 24 Q 54 14.6 70 18.6" dark={dark} w={3.4} />
      </g>
    ),
  },
  {
    // Short sides, length kept on top and pushed back.
    id: 'taperTop', label: 'Taper',
    front: (c, dark) => (
      <g>
        <path d="M 38.6 50 C 36.6 26.6 46 14.6 61.4 14.6 C 74 14.6 82.6 21.4 84.6 33 C 86 41 85.4 46.6 84 50 C 83 43 80.6 38.6 76.6 36.6 C 72 34.4 60 35 48 41.4 C 46.6 36 44.6 33 41.4 32.6 C 39.6 36.6 38.8 42.6 38.6 50 Z" fill={c} {...edge} />
        {/* The taper line: short at the sides, length kept on top. */}
        <path d="M 41.4 32.6 C 45 34.6 47 38 48 41.4" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />
        <Shine d="M 54 20.6 Q 68 18.6 78 26" dark={dark} />
      </g>
    ),
  },
  {
    // Grown past the ears and onto the neck.
    id: 'longBoy', label: 'Long',
    // Ends at the jaw and cut square, with a side parting — the girls' long
    // styles fall past the shoulders and taper, so the two do not collide.
    back: (c) => <path d="M 31.4 56 C 29.4 31 43 17.4 60 17.4 C 77 17.4 90.6 31 88.6 56 L 88.6 78 L 31.4 78 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 31.4 54 C 30.6 66 32 76 34.6 82.6 L 46 82.6 C 43 74 41.4 64 42 54 Z" fill={c} {...edge} />
        <path d="M 88.6 54 C 89.4 66 88 76 85.4 82.6 L 74 82.6 C 77 74 78.6 64 78 54 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 55 C 31 29.4 44.6 16.6 60 16.6 C 76.6 16.6 90 30 88 55 C 86 44.6 82 39 76.6 36.6 C 68.6 33 54 35 46 42.6 C 47 35.4 45 31.4 40 29.4 C 36 35 33.6 43.4 32.6 55 Z" fill={c} {...edge} />
        <path d="M 40 29.4 C 43.6 33.4 45.4 38 46 42.6" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />
      </g>
    ),
  },
  {
    // Tied up: the outline grows a knot above the crown.
    id: 'manBun', label: 'Man bun',
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={13.4} r={10.4} fill={c} {...edge} />
        <path d="M 51 20.6 Q 60 25.4 69 20.6" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d={`M 36 51 C 35.6 34.6 46.4 23 60 23 C 73.6 23 84.4 34.6 84 51 ${BROW.replace('36 52', '36 51')} Z`} fill={c} {...edge} />
        <Shine d="M 46 32 Q 55 27.4 64 27.4" dark={dark} w={2.2} />
      </g>
    ),
  },
  {
    // Nothing at all — the silhouette is the head, which is what makes it
    // unmistakable beside fifteen cuts that add mass.
    id: 'shaved', label: 'Shaved',
    // Nothing at all. It used to wash a faint tint over the crown, which read
    // as thin hair rather than a shaved head — the whole point of this option
    // is that the silhouette IS the head.
    front: () => <g />,
  },
  {
    // Curls grown long: a wide lumpy mass on top that carries on past the ears
    // and onto the neck. The short curls stop at the hairline; this does not.
    id: 'curlyLongBoy', label: 'Long curly',
    back: (c) => <path d="M 29.4 58 C 25 30 41 14.6 60 14.6 C 79 14.6 95 30 90.6 58 L 90.6 82 L 29.4 82 Z" fill={c} {...edge} />,
    // Six stroked circles down each side read as loose beads rather than hair.
    // One scalloped lock per side keeps the curl without the string of balls.
    overShoulder: (c) => (
      <g>
        <path d="M 32.6 54 C 24.6 60 26.4 66.4 30.4 70 C 24.4 74.4 26.6 82 33.4 87 C 38.6 90 44.4 86.6 44.4 80.6 C 44.4 71.6 45.4 62 43.4 54 Z" fill={c} {...edge} />
        <path d="M 87.4 54 C 95.4 60 93.6 66.4 89.6 70 C 95.6 74.4 93.4 82 86.6 87 C 81.4 90 75.6 86.6 75.6 80.6 C 75.6 71.6 74.6 62 76.6 54 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 30 55 C 23.4 47 25.4 33 34 27.6 C 32.4 17.6 40.6 9.6 49.6 12.6 C 53.6 6 65.4 6 69.4 12 C 78.6 8.4 87.6 16 86.6 26.4 C 94.4 32 93.4 47.6 87.4 55 C 85 45.4 80.6 39.6 74.6 36.8 C 67.4 33.6 52.6 33.6 45.4 36.8 C 39.4 39.6 32.6 45.4 30 55 Z" fill={c} {...edge} />
        <Shine d="M 38 25 Q 54 15.4 70 19" dark={dark} w={3.4} />
      </g>
    ),
  },
  {
    // A tall roll at the front, tight everywhere else.
    id: 'pompadour', label: 'Pompadour',
    front: (c, dark) => (
      <g>
        <path d="M 35.4 51 C 34 32.6 37.4 18.6 45.4 10.6 C 53.4 2.6 68.6 3.4 75.4 12.6 C 80 18.6 80.6 25.4 77.4 31.4 C 82.6 35.4 85.4 42 84.6 51 C 82.6 43 79.4 38.6 75 36.6 C 68 33.6 52 33.6 45 36.6 C 40.6 38.6 37.4 43 35.4 51 Z" fill={c} {...edge} />
        <path d="M 48 18.6 C 56 11.4 68 12 74 19.4" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.5} />
      </g>
    ),
  },
  {
    // Combed flat and straight back: low, smooth, with comb lines.
    id: 'slickBack', label: 'Slicked back',
    front: (c, dark) => (
      <g>
        <path d="M 34.6 51 C 33.4 30 44.6 18.6 60 18.6 C 75.4 18.6 86.6 30 85.4 51 C 84.6 41 82 36 78 34 C 71 30.6 49 30.6 42 34 C 38 36 35.4 41 34.6 51 Z" fill={c} {...edge} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${44 + i * 8} 22.6 C ${43 + i * 8} 27 ${42.6 + i * 8} 30.6 ${42.6 + i * 8} 33.4`} stroke={dark} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.5} />
        ))}
      </g>
    ),
  },
  {
    // Short at the front and sides, long down the back only.
    id: 'mullet', label: 'Mullet',
    // The length belongs BEHIND the shoulders and tapers to a point; it used
    // to hang in front as a shapeless bib across the chest, which is what made
    // it look wrong rather than like a mullet.
    back: (c, dark) => (
      <g>
        <path d="M 36.6 50 C 35 28.6 45.4 17.4 60 17.4 C 74.6 17.4 85 28.6 83.4 50 L 83.4 66 C 80 82 72 94 60 100 C 48 94 40 82 36.6 66 Z" fill={c} {...edge} />
        <path d="M 47 68 C 50 80 54 89 60 94 C 66 89 70 80 73 68" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.45} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 35.4 50 C 34 28.6 45.4 17.4 60 17.4 C 74.6 17.4 86 28.6 84.6 50 C 83 41.4 80 37 75.4 35 C 68.6 32 51.4 32 44.6 35 C 40 37 37 41.4 35.4 50 Z" fill={c} {...edge} />
        <Shine d="M 45 26.6 Q 56 21.4 67 23" dark={dark} />
      </g>
    ),
  },
  {
    // Cut round the head at one length: a continuous curve with no temples.
    id: 'bowl', label: 'Bowl',
    front: (c, dark) => (
      <g>
        <path d="M 31.4 44 C 30 26 43.4 14.6 60 14.6 C 76.6 14.6 90 26 88.6 44 C 86.6 46.6 82.6 48 77 48.6 C 66 49.6 54 49.6 43 48.6 C 37.4 48 33.4 46.6 31.4 44 Z" fill={c} {...edge} />
        <Shine d="M 42 25.4 Q 55 19 68 21" dark={dark} />
      </g>
    ),
  },
  {
    // Squared off flat across the top — the only cut with no curve up there.
    id: 'flatTop', label: 'Flat top',
    front: (c, dark) => (
      <g>
        <path d="M 36.6 51 L 36.6 24.6 C 36.6 21 39.4 18.4 43 18.4 L 77 18.4 C 80.6 18.4 83.4 21 83.4 24.6 L 83.4 51 C 81.4 43 78 38.6 73.4 36.6 C 67 34 53 34 46.6 36.6 C 42 38.6 38.6 43 36.6 51 Z" fill={c} {...edge} />
        <path d="M 43 24 L 66 24" stroke={dark} strokeWidth={2.4} strokeLinecap="round" opacity={0.45} />
      </g>
    ),
  },
]

export const GIRL_HAIR: HairStyle[] = [
  // ── Hijab ────────────────────────────────────────────────────────────
  // Five, not one. They differ in how the fabric sits and how far it falls,
  // which is what actually distinguishes them in life.
  {
    // Wrapped turban-style: same coverage at the hairline, no drape, and the
    // fold sits to one side.
    id: 'hijabWrap', label: 'Hijab wrap', usesHat: true,
    back: (c) => <path d="M 29.4 56 C 27.4 28.6 42.6 13.4 60 13.4 C 77.4 13.4 92.6 28.6 90.6 56 L 90.6 72 L 29.4 72 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <path d="M 29.4 54 C 28.6 64 30.6 72.6 34.6 79.4 C 41 84.6 79 84.6 85.4 79.4 C 89.4 72.6 91.4 64 90.6 54 C 88 66.6 82.6 75 75.4 79 C 69 82.6 51 82.6 44.6 79 C 37.4 75 32 66.6 29.4 54 Z" fill={c} {...edge} />
    ),
    front: (c, dark) => (
      <g>
        <path d={band(29.4, 15.4, 66)} fill={c} {...edge} />
        <path d="M 33 38 C 44.6 29.4 75.4 29.4 87 38" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d="M 74 24 C 84.6 20.6 92 25.4 90.6 33 C 86.6 27.4 81 24.6 74 24 Z" fill={shade(c, 0.3)} {...edge} />
      </g>
    ),
  },

  // ── Uncovered ────────────────────────────────────────────────────────
  {
    // Long and straight, past the shoulders both sides.
    id: 'longStraight', label: 'Long', 
    back: (c) => <path d="M 28.6 58 C 26.6 30 41.4 15.4 60 15.4 C 78.6 15.4 93.4 30 91.4 58 L 91.4 96 L 28.6 96 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 28.6 56 C 27.4 78 29.4 98 33 114 L 47 114 C 42 96 40.4 76 41.4 56 Z" fill={c} {...edge} />
        <path d="M 91.4 56 C 92.6 78 90.6 98 87 114 L 73 114 C 78 96 79.6 76 78.6 56 Z" fill={c} {...edge} />
        <path d="M 34 66 C 33 82 34 96 36 108" stroke={dark} strokeWidth={2} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 30.6 57 C 28.6 29.4 43 15.4 60 15.4 C 77 15.4 91.4 29.4 89.4 57 C 87.4 45.4 83 39.4 77 36.6 C 68.6 33 51.4 33 43 36.6 C 37 39.4 32.6 45.4 30.6 57 Z" fill={c} {...edge} />
        <Shine d="M 42 27 Q 55 20.6 68 22.6" dark={dark} />
      </g>
    ),
  },
  {
    // The same length with a wave through the outer edge — the common one.
    id: 'longWavy', label: 'Long wavy',
    back: (c) => <path d="M 26.6 58 C 24.6 29.4 40.6 14.6 60 14.6 C 79.4 14.6 95.4 29.4 93.4 58 L 93.4 96 L 26.6 96 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 26.6 56 C 20.6 70 30 79 24.6 90.6 C 20.6 100 29.4 106 26 116 L 44 116 C 39 96 38 74 40.6 56 Z" fill={c} {...edge} />
        <path d="M 93.4 56 C 99.4 70 90 79 95.4 90.6 C 99.4 100 90.6 106 94 116 L 76 116 C 81 96 82 74 79.4 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 29 57 C 26.6 28.6 42 14.6 60 14.6 C 78 14.6 93.4 28.6 91 57 C 88.6 45 84 39 77.4 36.4 C 68.6 32.6 51.4 32.6 42.6 36.4 C 36 39 31.4 45 29 57 Z" fill={c} {...edge} />
        <Shine d="M 41 26.6 Q 55 19.4 69 22" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // Long ringlets: a lumpy outline all the way down.
    id: 'curlyLong', label: 'Long curls',
    back: (c) => <path d="M 24 58 C 20 28 38.6 10.6 60 10.6 C 81.4 10.6 100 28 96 58 L 96 92 L 24 92 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <circle key={`l${i}`} cx={27 + (i % 2) * 7} cy={62 + i * 13} r={9.4} fill={c} {...edge} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <circle key={`r${i}`} cx={93 - (i % 2) * 7} cy={62 + i * 13} r={9.4} fill={c} {...edge} />
        ))}
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 25.4 56 C 18 47 20 30.6 30.6 24.6 C 29.4 13.4 40.6 5.4 51 9 C 55.4 1.4 68.6 1.4 73.4 8.6 C 84.6 4.6 96 14 94 26 C 102.6 32.6 101.4 48.6 94.6 56 C 91.4 45.4 86 39.4 78 36.4 C 68.6 32.6 51.4 32.6 42 36.4 C 34 39.4 28.6 45.4 25.4 56 Z" fill={c} {...edge} />
        <Shine d="M 38 25 Q 54 15.4 70 19" dark={dark} w={3.4} />
      </g>
    ),
  },
  {
    // Curls at shoulder length.
    id: 'curlyShoulder', label: 'Curls',
    back: (c) => <path d="M 27.4 58 C 23.4 30.6 40 15.4 60 15.4 C 80 15.4 96.6 30.6 92.6 58 L 92.6 80 L 27.4 80 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        {[0, 1, 2].map((i) => (
          <circle key={`l${i}`} cx={31 + (i % 2) * 6} cy={62 + i * 12} r={8.6} fill={c} {...edge} />
        ))}
        {[0, 1, 2].map((i) => (
          <circle key={`r${i}`} cx={89 - (i % 2) * 6} cy={62 + i * 12} r={8.6} fill={c} {...edge} />
        ))}
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 28 55 C 22 46.6 23.6 32 33 26.6 C 32 16.6 42 9.4 51.4 12.6 C 56 6 68 6 72.6 12 C 82.6 8.6 92.6 17 91 27.4 C 98.6 33.4 97.4 48 91.4 55 C 88.6 45 83.4 39.4 76.6 36.6 C 68 33 52 33 43.4 36.6 C 36.6 39.4 31 45 28 55 Z" fill={c} {...edge} />
        <Shine d="M 40 26 Q 54 17.6 68 20.6" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // Cut at the jaw, blunt across the bottom — the widest silhouette here.
    id: 'bob', label: 'Bob',
    back: (c) => <path d="M 29.4 58 C 27.4 30 42.6 16 60 16 C 77.4 16 92.6 30 90.6 58 L 90.6 76 L 29.4 76 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <path d="M 29.4 54 C 25.4 62 24 70.6 24.6 79 L 46 79 C 41.4 70.6 40 62 40.6 54 Z M 90.6 54 C 94.6 62 96 70.6 95.4 79 L 74 79 C 78.6 70.6 80 62 79.4 54 Z" fill={c} {...edge} />
    ),
    front: (c, dark) => (
      <g>
        <path d="M 31 57 C 29 29.4 43.4 16 60 16 C 76.6 16 91 29.4 89 57 C 87 45.4 82.6 39.4 77 36.6 C 68.6 33 51.4 33 43 36.6 C 37.4 39.4 33 45.4 31 57 Z" fill={c} {...edge} />
        <Shine d="M 43 27.4 Q 55 21 67 23" dark={dark} />
      </g>
    ),
  },
  {
    // Shoulder length, ends turning inward.
    id: 'lob', label: 'Shoulder',
    back: (c) => <path d="M 29.4 58 C 27.4 30 42.6 16 60 16 C 77.4 16 92.6 30 90.6 58 L 90.6 84 L 29.4 84 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 29.4 54 C 27.4 70 30.6 84 38 92.6 C 44.6 90.6 48.6 85.4 48.6 78 C 42.6 71 40 62.6 40.6 54 Z" fill={c} {...edge} />
        <path d="M 90.6 54 C 92.6 70 89.4 84 82 92.6 C 75.4 90.6 71.4 85.4 71.4 78 C 77.4 71 80 62.6 79.4 54 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 31 57 C 29 29.4 43.4 16 60 16 C 76.6 16 91 29.4 89 57 C 87 45.4 82.6 39.4 77 36.6 C 68.6 33 51.4 33 43 36.6 C 37.4 39.4 33 45.4 31 57 Z" fill={c} {...edge} />
        <Shine d="M 43 27.4 Q 55 21 67 23" dark={dark} />
      </g>
    ),
  },
  {
    // Long, with the fringe cut straight across the brow.
    id: 'fringeLong', label: 'Fringe',
    back: (c) => <path d="M 28.6 58 C 26.6 30 41.4 15.4 60 15.4 C 78.6 15.4 93.4 30 91.4 58 L 91.4 94 L 28.6 94 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 28.6 56 C 27.4 76 29.4 96 33 110 L 47 110 C 42 92 40.4 74 41.4 56 Z" fill={c} {...edge} />
        <path d="M 91.4 56 C 92.6 76 90.6 96 87 110 L 73 110 C 78 92 79.6 74 78.6 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 30.6 57 C 28.6 29.4 43 15.4 60 15.4 C 77 15.4 91.4 29.4 89.4 57 L 89.4 41 L 30.6 41 Z" fill={c} {...edge} />
        <Shine d="M 42 27 Q 55 21 68 22.6" dark={dark} />
      </g>
    ),
  },
  {
    // Gathered high and sweeping behind.
    id: 'ponytail', label: 'Ponytail',
    back: (c, dark) => (
      <g>
        <path d="M 74 22 C 92 19.4 103.4 33 100 51 C 97.4 64.6 92 74 85 78.6 C 89.4 67 90.6 55.4 88.4 45 C 86 34.6 80.6 27 74 22 Z" fill={c} {...edge} />
        <path d="M 79 28.6 C 88 35.4 91.4 46.6 89 60" stroke={dark} strokeWidth={2.4} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33.4 53 C 32 30.6 44.6 18.6 60 18.6 C 75.4 18.6 88 30.6 86.6 53 C 84.6 44 81 39 75.6 36.6 C 68 33.4 52 33.4 44.4 36.6 C 39 39 35.4 44 33.4 53 Z" fill={c} {...edge} />
        <Shine d="M 44 28.6 Q 56 22.6 68 25.4" dark={dark} />
      </g>
    ),
  },
  {
    // Low and neat at the nape — the practical school one.
    id: 'lowBun', label: 'Low bun',
    back: (c, dark) => (
      <g>
        <path d="M 31.4 56 C 29.4 30.6 43.4 17.4 60 17.4 C 76.6 17.4 90.6 30.6 88.6 56 L 88.6 70 L 31.4 70 Z" fill={c} {...edge} />
        <circle cx={60} cy={80.6} r={11.4} fill={c} {...edge} />
        <path d="M 51.4 74 Q 60 79.4 68.6 74" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 55 C 31 29.4 44.6 17.4 60 17.4 C 75.4 17.4 89 29.4 87.4 55 C 85.4 44.6 81.4 39.4 76 36.6 C 68 33.4 52 33.4 44 36.6 C 38.6 39.4 34.6 44.6 32.6 55 Z" fill={c} {...edge} />
        <Shine d="M 43 27.4 Q 55 21.4 67 23.4" dark={dark} />
      </g>
    ),
  },
  {
    // Gathered on top of the head.
    id: 'topBun', label: 'Top bun',
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={12.6} r={11.4} fill={c} {...edge} />
        <path d="M 50.6 20 Q 60 25.4 69.4 20" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.6 52 C 33.6 32.6 45.4 21.4 60 21.4 C 74.6 21.4 86.4 32.6 85.4 52 C 83.4 43.4 80 38.6 75 36.4 C 67.6 33.4 52.4 33.4 45 36.4 C 40 38.6 36.6 43.4 34.6 52 Z" fill={c} {...edge} />
        <Shine d="M 45 30 Q 56 25 67 27" dark={dark} w={2.4} />
      </g>
    ),
  },
  {
    // One plait, drawn as segments so the edge is notched.
    id: 'braidSingle', label: 'Plait',
    back: (c) => <path d="M 30.6 57 C 28.6 30 43.4 16 60 16 C 76.6 16 91.4 30 89.4 57 L 89.4 72 L 30.6 72 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={78} cy={66 + i * 13} rx={7.6} ry={7.8} fill={c} {...edge} />
        ))}
        <path d="M 72 72 L 84 78 M 72 85 L 84 91 M 72 98 L 84 104" stroke={dark} strokeWidth={1.8} opacity={0.5} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32 55 C 30 29.4 44 16 60 16 C 76 16 90 29.4 88 55 C 86 45 82 39.4 76.6 36.6 C 68.6 33.4 51.4 33.4 43.4 36.6 C 38 39.4 34 45 32 55 Z" fill={c} {...edge} />
        <path d="M 60 17 L 60 36" stroke={dark} strokeWidth={2.2} strokeLinecap="round" opacity={0.5} />
      </g>
    ),
  },
  {
    // Two plaits, one either side.
    id: 'braidsTwo', label: 'Two plaits',
    back: (c) => <path d="M 30.6 57 C 28.6 30 43.4 16 60 16 C 76.6 16 91.4 30 89.4 57 L 89.4 72 L 30.6 72 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        {[34, 78].map((x, k) => (
          <g key={k}>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={x + 4} cy={66 + i * 12.6} rx={7.4} ry={7.6} fill={c} {...edge} />
            ))}
            <path d={`M ${x - 2} 72 L ${x + 10} 78 M ${x - 2} 85 L ${x + 10} 91 M ${x - 2} 97 L ${x + 10} 103`} stroke={dark} strokeWidth={1.8} opacity={0.5} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32 55 C 30 29.4 44 16 60 16 C 76 16 90 29.4 88 55 C 86 45 82 39.4 76.6 36.6 C 68.6 33.4 51.4 33.4 43.4 36.6 C 38 39.4 34 45 32 55 Z" fill={c} {...edge} />
        <path d="M 60 17 L 60 36" stroke={dark} strokeWidth={2.2} strokeLinecap="round" opacity={0.5} />
      </g>
    ),
  },
  {
    // Top tied back, the rest left down.
    id: 'halfUp', label: 'Half up',
    back: (c) => (
      <g>
        <path d="M 29.4 58 C 27.4 30 42.6 16 60 16 C 77.4 16 92.6 30 90.6 58 L 90.6 86 L 29.4 86 Z" fill={c} {...edge} />
        <path d="M 50.6 12.6 C 54.6 8 65.4 8 69.4 12.6 C 72 17 68.6 22.6 60 22.6 C 51.4 22.6 48 17 50.6 12.6 Z" fill={c} {...edge} />
      </g>
    ),
    overShoulder: (c) => (
      <g>
        <path d="M 29.4 56 C 28.6 74 30.6 88 34 98 L 47 98 C 42.6 86 41 72 41.4 56 Z" fill={c} {...edge} />
        <path d="M 90.6 56 C 91.4 74 89.4 88 86 98 L 73 98 C 77.4 86 79 72 78.6 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 31 57 C 29 29.4 43.4 16 60 16 C 76.6 16 91 29.4 89 57 C 87 45.4 82.6 39.4 77 36.6 C 68.6 33 51.4 33 43 36.6 C 37.4 39.4 33 45.4 31 57 Z" fill={c} {...edge} />
        <Shine d="M 43 27.4 Q 55 21 67 23" dark={dark} />
      </g>
    ),
  },
  {
    // Cropped short, ears clear, wispy points at the temples.
    id: 'pixie', label: 'Pixie',
    front: (c, dark) => (
      <g>
        {/* The old pixie was a plain cap with wisps, which read as a boy's
            crop. A pixie's signature is the side sweep: the hairline sits
            high on the left and the fringe crosses the brow to a point
            beside the right eye. */}
        <path d="M 33.6 54 C 31 29 44 16 60 16 C 76.4 16 89 29 86.6 54 L 83.6 40.6 C 82.2 47 79.4 50.8 76.4 52.4 C 76 44.6 72 39.4 66 37 C 57 33.6 46 34.6 40 38.6 C 37.4 40.6 36 44 35.4 48 Z" fill={c} {...edge} />
        <Shine d="M 44 28 Q 56 21.4 68 24.6" dark={dark} />
      </g>
    ),
  },
  {
    // Very short bob, ending at the ear rather than the jaw.
    id: 'shortBob', label: 'Short bob',
    back: (c) => <path d="M 31.4 56 C 29.4 30 43.4 17.4 60 17.4 C 76.6 17.4 90.6 30 88.6 56 L 88.6 64 L 31.4 64 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <path d="M 31.4 54 C 30 60 29.4 65 30 69.4 L 44 69.4 C 41.4 64 40.6 59 41 54 Z M 88.6 54 C 90 60 90.6 65 90 69.4 L 76 69.4 C 78.6 64 79.4 59 79 54 Z" fill={c} {...edge} />
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 55 C 31 29.4 44.6 17.4 60 17.4 C 75.4 17.4 89 29.4 87.4 55 C 85.4 44.6 81.4 39 76 36.6 C 68 33.4 52 33.4 44 36.6 C 38.6 39 34.6 44.6 32.6 55 Z" fill={c} {...edge} />
        <Shine d="M 44 28 Q 56 21.6 68 23.6" dark={dark} />
      </g>
    ),
  },
  {
    // Gathered and swept over one shoulder, bare on the other side.
    id: 'sideSwept', label: 'Side swept',
    back: (c) => <path d="M 30.6 57 C 28.6 30 43 16.6 60 16.6 C 77 16.6 91.4 30 89.4 57 L 89.4 70 L 30.6 70 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 78 56 C 92 64 96 82 91 104 C 89 112 85 116 79 116 C 86 100 87 84 82 72 C 80 66 78.6 60 78 56 Z" fill={c} {...edge} />
        <path d="M 83 68 C 88 80 88 94 85 106" stroke={dark} strokeWidth={2} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 55 C 31 29.4 44.6 16.6 60 16.6 C 76.6 16.6 90 30 88 55 C 86 44 81.4 38 74 35.4 C 65 32 52 35 44 42.6 C 44.6 36 42.6 32 38.6 30.6 C 35 36 33.4 44 32.6 55 Z" fill={c} {...edge} />
        <path d="M 38.6 30.6 C 41.4 34.6 43.4 38.6 44 42.6" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.5} />
      </g>
    ),
  },
  {
    // A plait running across the crown like a band.
    id: 'crownBraid', label: 'Crown braid',
    back: (c) => <path d="M 31 57 C 29 30 43.4 16.6 60 16.6 C 76.6 16.6 91 30 89 57 L 89 74 L 31 74 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <path d="M 31 54 C 30 64 31 74 34 82 L 46 82 C 42.6 74 41 64 41.4 54 Z M 89 54 C 90 64 89 74 86 82 L 74 82 C 77.4 74 79 64 78.6 54 Z" fill={c} {...edge} />
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 55 C 31 29.4 44.6 16.6 60 16.6 C 75.4 16.6 89 29.4 87.4 55 C 85.4 44.6 81.4 39 76 36.6 C 68 33.4 52 33.4 44 36.6 C 38.6 39 34.6 44.6 32.6 55 Z" fill={c} {...edge} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} cx={38 + i * 8.8} cy={30 - Math.abs(i - 2.5) * 1.6} rx={5} ry={4.4} fill={shade(c, 0.26)} {...edge} />
        ))}
      </g>
    ),
  },
  {
    // Past the waist — the longest in the set by a clear margin.
    id: 'veryLong', label: 'Very long',
    back: (c) => <path d="M 28 58 C 26 29.4 41 14.6 60 14.6 C 79 14.6 94 29.4 92 58 L 92 104 L 28 104 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 28 56 C 26.6 82 28.6 108 32 120 L 47 120 C 42 100 40.6 78 41.4 56 Z" fill={c} {...edge} />
        <path d="M 92 56 C 93.4 82 91.4 108 88 120 L 73 120 C 78 100 79.4 78 78.6 56 Z" fill={c} {...edge} />
        <path d="M 34 68 C 33 88 33.6 106 35 118" stroke={dark} strokeWidth={2} fill="none" opacity={0.4} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 30 57 C 28 28.6 42.6 14.6 60 14.6 C 77.4 14.6 92 28.6 90 57 C 88 45 83.4 39 77 36.4 C 68.6 32.6 51.4 32.6 43 36.4 C 36.6 39 32 45 30 57 Z" fill={c} {...edge} />
        <Shine d="M 42 26.6 Q 55 19.4 68 21.6" dark={dark} />
      </g>
    ),
  },
  {
    // Jaw length with a wave through it, so it is not the blunt bob.
    id: 'wavyBob', label: 'Wavy bob',
    back: (c) => <path d="M 29.4 57 C 27.4 30 42.6 16.6 60 16.6 C 77.4 16.6 92.6 30 90.6 57 L 90.6 76 L 29.4 76 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 29.4 54 C 24.6 62 28.6 68 24 76 C 22 80 27 82 26 86 L 45 86 C 41 72 40 62 40.6 54 Z" fill={c} {...edge} />
        <path d="M 90.6 54 C 95.4 62 91.4 68 96 76 C 98 80 93 82 94 86 L 75 86 C 79 72 80 62 79.4 54 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 30.6 56 C 28.6 29.4 43.4 16.6 60 16.6 C 76.6 16.6 91.4 29.4 89.4 56 C 87 45 82.6 39 76.6 36.4 C 68 32.6 52 32.6 43.4 36.4 C 37.4 39 33 45 30.6 56 Z" fill={c} {...edge} />
        <Shine d="M 42 27 Q 52 20.6 61 24 Q 70 27.4 78 24" dark={dark} />
      </g>
    ),
  },
]

export function hairSet(g: Gender): HairStyle[] {
  return g === 'girl' ? GIRL_HAIR : BOY_HAIR
}
