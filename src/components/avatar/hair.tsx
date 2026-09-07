import { INK, STROKE, shade } from './palette'
import type { Gender } from './palette'

/**
 * Hair, headwear and hijab.
 *
 * Layers, back to front:
 *   back         - behind the head and body (volume, long fall)
 *   overShoulder - in front of the shirt, so long hair is actually visible
 *   front        - the hairline, over the forehead
 *
 * The head is an oval spanning x 35-85, y 22-82, centred on (60, 52); ears sit
 * at x 34.6 and 85.4. Every path below is drawn against that.
 *
 * DESIGN RULE, and the reason this file was redrawn: at 40-92px only the
 * OUTLINE reads. The previous set shared one outer arc and one hairline curve
 * between almost every style, varying only the shading inside it, so five
 * "different" short cuts were the same rounded cap and were indistinguishable
 * at avatar size. Each style here differs in silhouette instead - overall
 * height, width, the shape of the hairline, or something that breaks the
 * outline (a bun, a tail, a strip, a squared corner). Interior detail is a
 * bonus at large sizes and never the thing that tells two styles apart.
 *
 * `usesHat` marks the covered styles (kufi / turban / hijab / beanie), which
 * take the hat colour rather than the hair colour.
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
function Shine({ d, dark, w = 2.4 }: { d: string; dark: string; w?: number }) {
  return <path d={d} stroke={dark} strokeWidth={w} fill="none" strokeLinecap="round" opacity={0.5} />
}

/** The hairline most short cuts share, from the left temple to the right. */
const TEMPLES = 'C 82.4 44.6 79 40.2 74.2 38.2 C 67.6 35.6 52.4 35.6 45.8 38.2 C 41 40.2 37.6 44.6 35.6 52'

export const BOY_HAIR: HairStyle[] = [
  {
    // Hugs the skull: top at y=24 against y=19 for the rest, and a low
    // hairline, so it reads as a thin band rather than a cap.
    id: 'buzz', label: 'Buzz',
    front: (c, dark) => (
      <g>
        <path d={`M 36.4 50 C 36.2 35.6 46.8 24.4 60 24.4 C 73.2 24.4 83.8 35.6 83.6 50 C 81.6 43.6 78.6 40.8 74.6 39.4 C 68.2 37.2 51.8 37.2 45.4 39.4 C 41.4 40.8 38.4 43.6 36.4 50 Z`} fill={c} {...edge} />
        <Shine d="M 46 33 Q 54 28.6 62 28.4" dark={dark} w={2} />
      </g>
    ),
  },
  {
    // French crop: the fringe is cut straight across, so the bottom edge is a
    // horizontal line rather than the usual arch.
    id: 'crop', label: 'Crop',
    front: (c, dark) => (
      <g>
        <path d="M 35.4 52 C 34.8 31.4 46 19.6 60 19.6 C 74 19.6 85.2 31.4 84.6 52 L 84.6 41.4 L 35.4 41.4 Z" fill={c} {...edge} />
        <Shine d="M 44 30 Q 54 25 64 25" dark={dark} />
      </g>
    ),
  },
  {
    // Asymmetric: a parting notch cuts into the outline left of centre and one
    // side carries visibly more volume than the other.
    id: 'sidePart', label: 'Side part',
    front: (c, dark) => (
      <g>
        <path d="M 35 53 C 34.2 30 46 18.4 60.4 18.4 C 75.4 18.4 85.8 30.4 85 53 C 83.4 44 80.6 38.6 76 36.4 C 69 33.4 58 35.4 49.4 42.6 C 50.6 36.6 49 32.6 44.6 30.6 C 40.6 34 37.6 38.4 36.2 43.6 C 35.6 46.6 35.2 50 35 53 Z" fill={c} {...edge} />
        {/* The parting itself, which is what names the style. */}
        <path d="M 52.6 29.4 C 49 34.6 46.6 40 45.4 46" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.75} />
        <Shine d="M 58 27 Q 68 26 76 30" dark={dark} />
      </g>
    ),
  },
  {
    // Volume lifted well above the crown at the front; the peak breaks the
    // head's own outline by about 7px.
    id: 'quiff', label: 'Quiff',
    front: (c, dark) => (
      <g>
        <path d="M 35.6 53 C 34.6 34 38 20.6 46 13.4 C 53 7 64 6.6 71 12 C 76 16 78 22 76.6 28 C 82 33 85.4 41.4 84.4 53 C 82.4 44.6 79 40.2 74.2 38.2 C 67.6 35.6 52.4 35.6 45.8 38.2 C 41 40.2 37.6 44.6 35.6 53 Z" fill={c} {...edge} />
        <Shine d="M 50 24 Q 57 19.6 63 20" dark={dark} />
      </g>
    ),
  },
  {
    // Centre parting: two wings fall towards the brow leaving a V of bare
    // forehead between them.
    id: 'curtains', label: 'Curtains',
    front: (c, dark) => (
      <g>
        <path d="M 35 53 C 34.4 31 46 19.4 60 19.4 C 74 19.4 85.6 31 85 53 C 83.4 44 80.6 38.6 76.4 36.4 C 70.6 34.6 65.4 37.4 62.4 45 C 61.4 38 60.8 31.4 60 24.6 C 59.2 31.4 58.6 38 57.6 45 C 54.6 37.4 49.4 34.6 43.6 36.4 C 39.4 38.6 36.6 44 35 53 Z" fill={c} {...edge} />
        <path d="M 60 24.6 L 60 43" stroke={dark} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
        <Shine d="M 45 30 Q 51 26 56 26.6" dark={dark} />
      </g>
    ),
  },
  {
    // Wider than the head on both sides (x 29-91 against 35-85) and taller,
    // so the round mass is the whole signature.
    id: 'afro', label: 'Afro',
    front: (c, dark) => (
      <g>
        <path d="M 22 60 C 16 32 34 8.6 60 8.6 C 86 8.6 104 32 98 60 C 94.6 47 88.6 40 79 36.6 C 69.4 33 50.6 33 41 36.6 C 31.4 40 25.4 47 22 60 Z" fill={c} {...edge} />
        <Shine d="M 42 27 Q 54 20 66 20.6" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // Squared corners and vertical sides - the only style in the set with no
    // curve along the top.
    id: 'flatTop', label: 'Flat top',
    front: (c, dark) => (
      <g>
        <path d={`M 36 52 L 36 26.6 C 36 23.6 38.2 21.4 41.2 21.4 L 78.8 21.4 C 81.8 21.4 84 23.6 84 26.6 L 84 52 ${TEMPLES} Z`} fill={c} {...edge} />
        <Shine d="M 43 27 L 62 27" dark={dark} />
      </g>
    ),
  },
  {
    // Ropes that hang well past the jaw, front and back, so the outline is
    // vertical strokes rather than a mass.
    id: 'dreads', label: 'Dreads',
    back: (c, dark) => (
      <g>
        {/* Separate ropes with gaps between them, so the outline is vertical
            strokes. Drawn as one block before, which read as a helmet. */}
        <path d="M 36 40 C 33 31 45 19 60 19 C 75 19 87 31 84 40 Z" fill={c} {...edge} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={33 + i * 12} y={30} width={8.4} height={72} rx={4.2} fill={c} {...edge} />
        ))}
      </g>
    ),
    overShoulder: (c) => (
      <g>
        <rect x={29} y={56} width={8.5} height={54} rx={4.2} fill={c} {...edge} />
        <rect x={82.5} y={56} width={8.5} height={54} rx={4.2} fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d={`M 34.6 54 C 33.6 31 45.4 19 60 19 C 74.6 19 86.4 31 85.4 54 ${TEMPLES.replace('35.6 52', '34.6 54')} Z`} fill={c} {...edge} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${42 + i * 12} 22.6 L ${41 + i * 12} 37`} stroke={dark} strokeWidth={2.6} strokeLinecap="round" />
        ))}
      </g>
    ),
  },
  {
    // Flat to the skull with raised rows, so the top edge is scalloped where
    // every other short cut is smooth.
    id: 'cornrows', label: 'Cornrows',
    back: (c) => <path d="M 47 76 L 73 76 L 70 92 C 66 95 54 95 50 92 Z" fill={c} {...edge} />,
    front: (c, dark) => (
      <g>
        <path d="M 36 52 C 35.6 34.6 39 27 44 22.6 C 45.6 26 47.6 26 48.6 22.6 C 50.4 20.4 53 19 56 18.4 C 56.6 22 58.6 22 60 18.2 C 62.6 18.4 65.4 19.4 67.8 21 C 68.2 24.6 70.2 24.8 71.6 21.4 C 78 25.4 84.4 35 84 52 C 82.4 45 79.4 40.6 74.6 38.8 C 68 36.4 52 36.4 45.4 38.8 C 40.6 40.6 37.6 45 36 52 Z" fill={c} {...edge} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${44 + i * 8} 21.4 C ${43 + i * 8} 28 ${42.6 + i * 8} 33 ${42.6 + i * 8} 38`} stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        ))}
      </g>
    ),
  },
  {
    // No hair at all. The silhouette is the head, which is exactly what makes
    // it unmistakable next to seventeen cuts that all add mass.
    id: 'shaved', label: 'Shaved',
    front: (c, dark) => (
      <path d="M 38.6 47.6 C 40.4 35.6 49 28.6 60 28.6 C 71 28.6 79.6 35.6 81.4 47.6 C 78 41 70.4 37.6 60 37.6 C 49.6 37.6 42 41 38.6 47.6 Z" fill={c} opacity={0.28} />
    ),
  },
  {
    // Bumpy all the way round: the outline is a run of arcs rather than one
    // continuous curve, and it sits wider than the head.
    id: 'curly', label: 'Curly',
    front: (c, dark) => (
      <g>
        <path d="M 26 58 C 16.6 50 18 33.4 29 27.4 C 26.6 14.6 38.6 4.6 51 8.6 C 55.4 0.6 69.4 0.6 74 9 C 86.6 3.4 100 13.4 97.4 27 C 108 33.4 106.6 52 94 58 C 92 46 86.6 39.6 79 36.6 C 69.4 33 50.6 33 41 36.6 C 33.4 39.6 28 46 26 58 Z" fill={c} {...edge} />
        <Shine d="M 40 30 Q 52 21.4 64 23" dark={dark} w={3.4} />
      </g>
    ),
  },
  {
    // Tight sides, and a bun that clears the crown - the outline grows a
    // circle on top that nothing else in the set has.
    id: 'manBun', label: 'Man bun',
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={15.4} r={9.6} fill={c} {...edge} />
        <path d="M 52 22 Q 60 26 68 22" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d={`M 36.2 51 C 36 36 46.6 24.8 60 24.8 C 73.4 24.8 84 36 83.8 51 ${TEMPLES.replace('35.6 52', '36.2 51')} Z`} fill={c} {...edge} />
        <Shine d="M 46 32 Q 54 28 62 27.8" dark={dark} w={2} />
      </g>
    ),
  },
  {
    // Falls past the jaw on both sides and behind, framing the face.
    id: 'longBoy', label: 'Long',
    back: (c) => <path d="M 31 58 C 29 34 42 19 60 19 C 78 19 91 34 89 58 L 89 92 L 31 92 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 31 56 C 29.6 72 31.4 86 34.6 96 L 46 96 C 42 84 40.6 70 41.4 56 Z" fill={c} {...edge} />
        <path d="M 89 56 C 90.4 72 88.6 86 85.4 96 L 74 96 C 78 84 79.4 70 78.6 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33.6 55 C 32.6 31.4 45 19 60 19 C 75 19 87.4 31.4 86.4 55 C 84.4 45.6 80.6 40.6 75.4 38.4 C 68.4 35.6 51.6 35.6 44.6 38.4 C 39.4 40.6 35.6 45.6 33.6 55 Z" fill={c} {...edge} />
        <Shine d="M 44 30 Q 54 24.6 64 25" dark={dark} />
      </g>
    ),
  },
  {
    // A narrow tall strip with bare sides - the most extreme outline here.
    id: 'mohawk', label: 'Mohawk',
    front: (c, dark) => (
      <g>
        <path d="M 51 52 C 49.6 30 53 15.6 60 11.4 C 67 15.6 70.4 30 69 52 C 67 44 64 39.8 60 38.6 C 56 39.8 53 44 51 52 Z" fill={c} {...edge} />
        <path d="M 38.6 48 C 40.4 38 47 32.6 54 31.4 L 54 37.6 C 48.6 39 43.4 42.4 40.6 47.6 Z" fill={c} opacity={0.3} />
        <path d="M 81.4 48 C 79.6 38 73 32.6 66 31.4 L 66 37.6 C 71.4 39 76.6 42.4 79.4 47.6 Z" fill={c} opacity={0.3} />
        <Shine d="M 57 20 Q 60 16.6 63 20" dark={dark} />
      </g>
    ),
  },
  {
    // Medium length with an S-curved edge, longer at the sides than the crown.
    id: 'wavy', label: 'Wavy',
    front: (c, dark) => (
      <g>
        <path d="M 29.4 62 C 23.4 52 25.4 38 31.4 29.4 C 27.4 36.6 28 44.6 32.6 50.6 C 30.6 40 34.6 30.6 42.6 26 C 36.6 32.6 35 40.6 38 48 C 39.4 40 44.6 34.6 52 32.6 C 45.4 37.4 42.6 43.4 43.4 50 C 46 41.4 52 37 60 37 C 68 37 74 41.4 76.6 50 C 77.4 43.4 74.6 37.4 68 32.6 C 75.4 34.6 80.6 40 82 48 C 85 40.6 83.4 32.6 77.4 26 C 85.4 30.6 89.4 40 87.4 50.6 C 92 44.6 92.6 36.6 88.6 29.4 C 94.6 38 96.6 52 90.6 62 C 92 42 88 26.6 79.4 20.6 C 73.4 16.4 67 14.6 60 14.6 C 53 14.6 46.6 16.4 40.6 20.6 C 32 26.6 28 42 29.4 62 Z" fill={c} {...edge} />
        <Shine d="M 46 26 Q 55 21.6 64 22.4" dark={dark} />
      </g>
    ),
  },
  {
    // A flat cap sitting on the head, its brim a straight line across.
    id: 'kufi', label: 'Kufi', usesHat: true,
    front: (c, dark) => (
      <g>
        <path d="M 37 43.4 C 37 30.6 46.6 23.4 60 23.4 C 73.4 23.4 83 30.6 83 43.4 Z" fill={c} {...edge} />
        <path d="M 35.6 43.4 L 84.4 43.4 C 85.4 43.4 86 44.2 86 45.4 L 86 47.4 C 86 48.6 85.4 49.4 84.4 49.4 L 35.6 49.4 C 34.6 49.4 34 48.6 34 47.4 L 34 45.4 C 34 44.2 34.6 43.4 35.6 43.4 Z" fill={shade(c, 0.2)} {...edge} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${45 + i * 10} 30 L ${45 + i * 10} 38`} stroke={dark} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
        ))}
      </g>
    ),
  },
  {
    // Wrapped and bulky: taller and wider than any cut, with the wrap folds
    // reading as horizontal bands.
    id: 'turban', label: 'Turban', usesHat: true,
    front: (c, dark) => (
      <g>
        <path d="M 32.6 48 C 30.6 30 42 15.4 60 15.4 C 78 15.4 89.4 30 87.4 48 C 84.6 44 80 42 74 41.4 C 66 40.6 54 40.6 46 41.4 C 40 42 35.4 44 32.6 48 Z" fill={c} {...edge} />
        <path d="M 34.6 34.6 C 44 29.4 76 29.4 85.4 34.6" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M 36.6 25.4 C 46 21 74 21 83.4 25.4" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M 58 15.6 C 62 12 68 12.6 70 16.4 C 68 15.4 64 15 58 15.6 Z" fill={shade(c, 0.24)} {...edge} />
      </g>
    ),
  },
  {
    // Short sides, a squared block of volume on top, and a hard step between
    // the two - the fade line is part of the outline.
    id: 'fade', label: 'Fade',
    front: (c, dark) => (
      <g>
        <path d="M 38 50 L 38 30.6 C 38 24.6 47.4 19.6 60 19.6 C 72.6 19.6 82 24.6 82 30.6 L 82 50 C 82 43 79.6 39.4 76 38 L 76 33 C 72 31 48 31 44 33 L 44 38 C 40.4 39.4 38 43 38 50 Z" fill={c} {...edge} />
        <path d="M 44 33 C 48 31 72 31 76 33" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <Shine d="M 47 25 Q 56 22 65 22.6" dark={dark} />
      </g>
    ),
  },
]

export const GIRL_HAIR: HairStyle[] = [
  {
    // Straight and long past the shoulders on both sides.
    id: 'longStraight', label: 'Long',
    back: (c) => <path d="M 30 58 C 28 33 42 18.6 60 18.6 C 78 18.6 92 33 90 58 L 90 96 L 30 96 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 30 56 C 28.6 76 30 96 33 112 L 46.6 112 C 42 94 40.4 74 41.4 56 Z" fill={c} {...edge} />
        <path d="M 90 56 C 91.4 76 90 96 87 112 L 73.4 112 C 78 94 79.6 74 78.6 56 Z" fill={c} {...edge} />
        <path d="M 35 64 C 34.2 80 35 94 37 106" stroke={dark} strokeWidth={2} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33 56 C 31.6 30.6 44.6 18.6 60 18.6 C 75.4 18.6 88.4 30.6 87 56 C 85 45.4 81 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39 40.4 35 45.4 33 56 Z" fill={c} {...edge} />
        <Shine d="M 44 29 Q 54 23.6 64 24" dark={dark} />
      </g>
    ),
  },
  {
    // The same length, but the outer edge is scalloped into waves.
    id: 'longWavy', label: 'Long wavy',
    back: (c) => <path d="M 29 58 C 27 33 42 18.6 60 18.6 C 78 18.6 93 33 91 58 L 91 96 L 29 96 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 29.4 56 C 24.6 68 32 76 27.4 86 C 24 94 31 100 28.6 110 L 44 112 C 40 94 39 74 40.6 56 Z" fill={c} {...edge} />
        <path d="M 90.6 56 C 95.4 68 88 76 92.6 86 C 96 94 89 100 91.4 110 L 76 112 C 80 94 81 74 79.4 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 56 C 31 30.6 44.6 18.2 60 18.2 C 75.4 18.2 89 30.6 87.4 56 C 85.4 45.4 81 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39 40.4 34.6 45.4 32.6 56 Z" fill={c} {...edge} />
        <Shine d="M 43 29 Q 53 23.6 63 24" dark={dark} />
      </g>
    ),
  },
  {
    // Chin-length and blunt: widest at the jaw, cut flat across the bottom.
    id: 'bob', label: 'Bob',
    back: (c) => <path d="M 31 58 C 29.4 33 43 19 60 19 C 77 19 90.6 33 89 58 L 89 76 L 31 76 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      // Flares outward to the jaw and stops flat — the widest point of any
      // girl's style, so it cannot be mistaken for the long ones.
      <path d="M 30 54 C 26.6 62 25.4 70 26 78 L 46 78 C 42 70 40.6 62 41 54 Z M 90 54 C 93.4 62 94.6 70 94 78 L 74 78 C 78 70 79.4 62 79 54 Z" fill={c} {...edge} />
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33.6 56 C 32.4 31.4 45 19 60 19 C 75 19 87.6 31.4 86.4 56 C 84.4 45.4 80.6 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39.4 40.4 35.6 45.4 33.6 56 Z" fill={c} {...edge} />
        <Shine d="M 45 29 Q 54 24 63 24.4" dark={dark} />
      </g>
    ),
  },
  {
    // Shoulder length, curving inward at the ends rather than hanging flat.
    id: 'lob', label: 'Shoulder',
    back: (c) => <path d="M 31 58 C 29.4 33 43 19 60 19 C 77 19 90.6 33 89 58 L 89 84 L 31 84 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 31 54 C 29 70 32 84 39 92 C 45 90 48.6 85 48.6 78 C 42.6 71 40 62.6 40.6 54 Z" fill={c} {...edge} />
        <path d="M 89 54 C 91 70 88 84 81 92 C 75 90 71.4 85 71.4 78 C 77.4 71 80 62.6 79.4 54 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33.6 56 C 32.4 31.4 45 19 60 19 C 75 19 87.6 31.4 86.4 56 C 84.4 45.4 80.6 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39.4 40.4 35.6 45.4 33.6 56 Z" fill={c} {...edge} />
        <Shine d="M 45 29 Q 54 24 63 24.4" dark={dark} />
      </g>
    ),
  },
  {
    // Cropped short with wispy points, ears clear of the hair.
    id: 'pixie', label: 'Pixie',
    front: (c, dark) => (
      <g>
        <path d="M 36 52 C 35 33 45.4 20.6 60 20.6 C 74.6 20.6 85 33 84 52 C 83.4 45 80.6 41.6 77 39.6 L 82 46.6 C 78 41 73 37.6 67 36.6 L 70 41 C 63 36.6 52 36.4 45 39.4 C 41.4 41.4 38.4 45.6 36 52 Z" fill={c} {...edge} />
        <Shine d="M 47 30 Q 55 25.6 63 26" dark={dark} />
      </g>
    ),
  },
  {
    // Sleek, with a round bun clearing the crown.
    id: 'bunHigh', label: 'Bun',
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={14.6} r={10.4} fill={c} {...edge} />
        <path d="M 51 21 Q 60 25.6 69 21" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 35.4 52 C 35 34.6 46 23.4 60 23.4 C 74 23.4 85 34.6 84.6 52 C 82.6 44.6 79.4 40.4 74.6 38.4 C 68 35.6 52 35.6 45.4 38.4 C 40.6 40.4 37.4 44.6 35.4 52 Z" fill={c} {...edge} />
        <Shine d="M 46 31 Q 54 27 62 26.8" dark={dark} w={2} />
      </g>
    ),
  },
  {
    // Two buns either side of the crown; the outline grows two ears of hair.
    id: 'spaceBuns', label: 'Space buns',
    back: (c) => (
      <g>
        <circle cx={40} cy={20.6} r={9} fill={c} {...edge} />
        <circle cx={80} cy={20.6} r={9} fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 35.4 52 C 35 34.6 46 23.4 60 23.4 C 74 23.4 85 34.6 84.6 52 C 82.6 44.6 79.4 40.4 74.6 38.4 C 68 35.6 52 35.6 45.4 38.4 C 40.6 40.4 37.4 44.6 35.4 52 Z" fill={c} {...edge} />
        <Shine d="M 50 28 Q 60 24.6 70 28" dark={dark} w={2} />
      </g>
    ),
  },
  {
    // Gathered high and sweeping off to one side.
    id: 'ponytailHigh', label: 'Ponytail',
    back: (c, dark) => (
      <g>
        <path d="M 74 24 C 90 22 100 34 97 50 C 95 62 90 70 84 74 C 88 64 89 54 87 45 C 85 36 80 29 74 24 Z" fill={c} {...edge} />
        <path d="M 78 30 C 86 36 89 46 87 58" stroke={dark} strokeWidth={2.2} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 35.4 52 C 35 33.6 46 21.4 60 21.4 C 74 21.4 85 33.6 84.6 52 C 82.6 44.6 79.4 40.4 74.6 38.4 C 68 35.6 52 35.6 45.4 38.4 C 40.6 40.4 37.4 44.6 35.4 52 Z" fill={c} {...edge} />
        <Shine d="M 46 30 Q 56 25.6 66 27" dark={dark} />
      </g>
    ),
  },
  {
    // Low and gathered over one shoulder, in front of the shirt.
    id: 'ponytailLow', label: 'Side tail',
    back: (c) => <path d="M 32 58 C 30.6 33.6 44 20.6 60 20.6 C 76 20.6 89.4 33.6 88 58 L 88 70 L 32 70 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 78 62 C 90 68 94 82 90 100 C 88 108 84 112 79 112 C 84 100 85 88 81 78 C 79 72 78 66 78 62 Z" fill={c} {...edge} />
        <path d="M 82 72 C 87 82 87 94 84 104" stroke={dark} strokeWidth={2} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34 54 C 33 32.6 45 20.6 60 20.6 C 75 20.6 87 32.6 86 54 C 84 45 80.6 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39.4 40.4 36 45 34 54 Z" fill={c} {...edge} />
        <Shine d="M 45 29 Q 55 24 65 25" dark={dark} />
      </g>
    ),
  },
  {
    // Two plaits down the front, drawn as segments so the edge is notched.
    id: 'braids', label: 'Braids',
    back: (c) => <path d="M 32 58 C 30.6 33 44 19.4 60 19.4 C 76 19.4 89.4 33 88 58 L 88 72 L 32 72 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        {[36.4, 76].map((x, k) => (
          <g key={k}>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={x + 3.6} cy={64 + i * 12} rx={7} ry={7.2} fill={c} {...edge} />
            ))}
            <path d={`M ${x - 2} 70 L ${x + 9} 76 M ${x - 2} 82 L ${x + 9} 88 M ${x - 2} 94 L ${x + 9} 100`} stroke={dark} strokeWidth={1.8} opacity={0.55} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34 54 C 33 31.4 45 19.4 60 19.4 C 75 19.4 87 31.4 86 54 C 84 45 80.6 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39.4 40.4 36 45 34 54 Z" fill={c} {...edge} />
        <path d="M 60 20 L 60 37" stroke={dark} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
      </g>
    ),
  },
  {
    // Many long braids: a wide, heavy silhouette that reaches the chest.
    id: 'boxBraids', label: 'Box braids',
    back: (c) => <path d="M 28 58 C 26 32 41 17.6 60 17.6 C 79 17.6 94 32 92 58 L 92 100 L 28 100 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        {[27.6, 36, 76, 84.4].map((x, i) => (
          <rect key={i} x={x} y={56} width={8.4} height={56} rx={4.2} fill={c} {...edge} />
        ))}
        <path d="M 32 68 L 32 104 M 88 68 L 88 104" stroke={dark} strokeWidth={1.6} opacity={0.45} strokeLinecap="round" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 30.6 56 C 29 30.6 43 17.6 60 17.6 C 77 17.6 91 30.6 89.4 56 C 87 45.4 82.6 40.4 76.4 38.2 C 68.6 35.4 51.4 35.4 43.6 38.2 C 37.4 40.4 33 45.4 30.6 56 Z" fill={c} {...edge} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${43 + i * 8.5} 20.6 L ${42.6 + i * 8.5} 36`} stroke={dark} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
        ))}
      </g>
    ),
  },
  {
    // A round halo, wider and taller than the head.
    id: 'afroGirl', label: 'Afro',
    front: (c, dark) => (
      <g>
        <path d="M 20.6 62 C 14 32 33 6.6 60 6.6 C 87 6.6 106 32 99.4 62 C 95.4 47.4 89 40 79 36.6 C 69.4 33 50.6 33 41 36.6 C 31 40 24.6 47.4 20.6 62 Z" fill={c} {...edge} />
        <Shine d="M 41 26 Q 54 18.6 67 19.6" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // Shoulder-length ringlets: the outline is a run of loops.
    id: 'curlyGirl', label: 'Curly',
    back: (c) => <path d="M 30 58 C 28 33 42 18.6 60 18.6 C 78 18.6 92 33 90 58 L 90 82 L 30 82 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        {[0, 1, 2].map((i) => (
          <circle key={`l${i}`} cx={33 + (i % 2) * 5} cy={62 + i * 11} r={8} fill={c} {...edge} />
        ))}
        {[0, 1, 2].map((i) => (
          <circle key={`r${i}`} cx={87 - (i % 2) * 5} cy={62 + i * 11} r={8} fill={c} {...edge} />
        ))}
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 31.6 55 C 28.6 46 30 37 35 31 C 35.4 24.6 41 19.6 47.6 19.6 C 52 15.4 60 14.6 65.6 17.6 C 72.6 15.6 80 19.6 82.4 26.4 C 88.4 30 90.6 38 88 45 C 89.4 48.6 89.4 52 88.4 55.4 C 86 46.6 81.6 40.6 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 38.4 40.6 34 46.6 31.6 55 Z" fill={c} {...edge} />
        <Shine d="M 43 28 Q 53 22 63 23" dark={dark} w={3} />
      </g>
    ),
  },
  {
    // Top gathered into a knot with the rest left down.
    id: 'halfUp', label: 'Half up',
    back: (c, dark) => (
      <g>
        <path d="M 31 58 C 29.4 33 43 19 60 19 C 77 19 90.6 33 89 58 L 89 86 L 31 86 Z" fill={c} {...edge} />
        <path d="M 51.4 14.6 C 55 10.6 65 10.6 68.6 14.6 C 71 18.6 68 23.4 60 23.4 C 52 23.4 49 18.6 51.4 14.6 Z" fill={c} {...edge} />
      </g>
    ),
    overShoulder: (c) => (
      <g>
        <path d="M 31 56 C 30 72 31.6 86 35 96 L 46 96 C 42 84 40.4 70 41.4 56 Z" fill={c} {...edge} />
        <path d="M 89 56 C 90 72 88.4 86 85 96 L 74 96 C 78 84 79.6 70 78.6 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33.6 56 C 32.4 31.4 45 19 60 19 C 75 19 87.6 31.4 86.4 56 C 84.4 45.4 80.6 40.4 75.4 38.2 C 68.4 35.4 51.6 35.4 44.6 38.2 C 39.4 40.4 35.6 45.4 33.6 56 Z" fill={c} {...edge} />
        <Shine d="M 45 29 Q 54 24 63 24.4" dark={dark} />
      </g>
    ),
  },
  {
    // Long, with a blunt fringe cut straight across the brow.
    id: 'bangsLong', label: 'Fringe',
    back: (c) => <path d="M 30 58 C 28 33 42 18.6 60 18.6 C 78 18.6 92 33 90 58 L 90 94 L 30 94 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <g>
        <path d="M 30 56 C 29 76 30.6 96 34 110 L 46.6 110 C 42 92 40.4 74 41.4 56 Z" fill={c} {...edge} />
        <path d="M 90 56 C 91 76 89.4 96 86 110 L 73.4 110 C 78 92 79.6 74 78.6 56 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33 56 C 31.6 30.6 44.6 18.6 60 18.6 C 75.4 18.6 88.4 30.6 87 56 L 87 42.6 L 33 42.6 Z" fill={c} {...edge} />
        <Shine d="M 43 29 Q 53 24 63 24.6" dark={dark} />
      </g>
    ),
  },
  {
    // A draped hijab: the scarf follows the jaw, tucks under the chin and
    // falls over the shoulders. It covers the hairline completely, which is
    // the point, so the silhouette is the drape rather than the head.
    id: 'hijab', label: 'Hijab', usesHat: true,
    back: (c) => <path d="M 28.6 56 C 26.6 30 41 15.4 60 15.4 C 79 15.4 93.4 30 91.4 56 L 91.4 78 L 28.6 78 Z" fill={c} {...edge} />,
    overShoulder: (c, dark) => (
      <g>
        <path d="M 28.6 54 C 26.6 74 29.4 94 35 108 L 85 108 C 90.6 94 93.4 74 91.4 54 C 89 68 84 78 76 83 C 70 86.6 50 86.6 44 83 C 36 78 31 68 28.6 54 Z" fill={c} {...edge} />
        <path d="M 44 62 C 48 76 54 82 60 82 C 66 82 72 76 76 62 C 70 72 66 76 60 76 C 54 76 50 72 44 62 Z" fill={shade(c, 0.36)} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 31 60 C 29.4 32 43.4 17.4 60 17.4 C 76.6 17.4 90.6 32 89 60 C 87 48.6 83.4 41 78 36.6 C 73 32.6 47 32.6 42 36.6 C 36.6 41 33 48.6 31 60 Z" fill={c} {...edge} />
        <path d="M 42 36.6 C 47 32.6 73 32.6 78 36.6" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    ),
  },
  {
    // The wrapped variant: same coverage at the hairline, no shoulder drape,
    // and the fold knot sits to one side.
    id: 'hijabWrap', label: 'Wrap', usesHat: true,
    back: (c) => <path d="M 30 56 C 28 30.6 42.6 16.6 60 16.6 C 77.4 16.6 92 30.6 90 56 L 90 74 L 30 74 Z" fill={c} {...edge} />,
    overShoulder: (c) => (
      <path d="M 30 54 C 29 64 30.6 72 34 79 C 40 84 80 84 86 79 C 89.4 72 91 64 90 54 C 87.6 66 82.6 74 75.4 78 C 69.4 81 50.6 81 44.6 78 C 37.4 74 32.4 66 30 54 Z" fill={c} {...edge} />
    ),
    front: (c, dark) => (
      <g>
        <path d="M 31.4 58 C 30 31.4 43.6 17.4 60 17.4 C 76.4 17.4 90 31.4 88.6 58 C 86.6 47.4 83 40.4 77.6 36.4 C 72.6 32.6 47.4 32.6 42.4 36.4 C 37 40.4 33.4 47.4 31.4 58 Z" fill={c} {...edge} />
        <path d="M 33 40 C 44 33 76 33 87 40" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.65} />
        <path d="M 76 30 C 84 27 90 31 89 37 C 86 33 82 31 76 30 Z" fill={shade(c, 0.28)} {...edge} />
      </g>
    ),
  },
  {
    // A knitted hat with a folded brim and a bobble, hair showing below it.
    id: 'beanie', label: 'Beanie', usesHat: true,
    back: (c) => <path d="M 33 56 C 32 38 44 26 60 26 C 76 26 88 38 87 56 L 87 70 L 33 70 Z" fill={shade(c, 0.5)} {...edge} />,
    front: (c, dark) => (
      <g>
        <circle cx={60} cy={13.6} r={5.4} fill={shade(c, 0.2)} {...edge} />
        <path d="M 35.4 42.6 C 35.4 27.4 46 18 60 18 C 74 18 84.6 27.4 84.6 42.6 Z" fill={c} {...edge} />
        <path d="M 34 42.6 L 86 42.6 C 87.4 42.6 88.4 43.6 88.4 45 L 88.4 48.6 C 88.4 50 87.4 51 86 51 L 34 51 C 32.6 51 31.6 50 31.6 48.6 L 31.6 45 C 31.6 43.6 32.6 42.6 34 42.6 Z" fill={shade(c, 0.18)} {...edge} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${43 + i * 8.5} 23 L ${43 + i * 8.5} 40`} stroke={dark} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
        ))}
      </g>
    ),
  },
]

export function hairSet(g: Gender): HairStyle[] {
  return g === 'girl' ? GIRL_HAIR : BOY_HAIR
}
